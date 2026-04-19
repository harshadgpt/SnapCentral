const mongoose = require('mongoose');

const SiteContentSchema = new mongoose.Schema({
    content_key: { type: String, required: true, unique: true },
    content_value: { type: String }
});

module.exports = mongoose.model('SiteContent', SiteContentSchema);
