const mongoose = require('mongoose');

const AdminSettingSchema = new mongoose.Schema({
    setting_key: { type: String, required: true, unique: true },
    setting_value: { type: String }
});

module.exports = mongoose.model('AdminSetting', AdminSettingSchema);
